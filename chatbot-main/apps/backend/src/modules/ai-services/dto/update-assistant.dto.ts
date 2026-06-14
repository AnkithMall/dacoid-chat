import { IsString, IsOptional, IsArray, ValidateNested,IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

class ToolVariable {
  @IsString()
  variableName: string;

  @IsString()
  variableDescription: string;
}

class Tool {
  @IsString()
  name: string;

  @IsString()
  function_type: string;

  @IsString()
  @IsOptional()
  url?: string;

  @IsString()
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ToolVariable)
  @IsOptional()
  variables?: ToolVariable[];
}

export class UpdateAssistantDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  model?: string;

  @IsString()
  @IsOptional()
  botModel?: string; // Include this if frontend sends it

  @IsString()
  @IsOptional()
  account?: string;

  @IsString()
  @IsOptional()
  instructions?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Tool)
  @IsOptional()
  tools?: Tool[];

  @IsArray()
  @IsOptional()
  functions?: any[];

  @IsString()
  @IsOptional()
  firstMessage?: string;

  @IsArray()
  @IsOptional()
  suggestions?: any[];

  @IsArray()
  @IsOptional()
  params?: any[];

  @IsOptional()
  default_values?: any; // Can also be a class with its own DTO if needed

  @IsBoolean()
  @IsOptional()
  isFormEnabled?: boolean;
}