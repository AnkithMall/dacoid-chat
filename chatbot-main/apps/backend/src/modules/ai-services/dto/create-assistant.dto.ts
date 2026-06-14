import { IsString, IsOptional, IsArray, ValidateNested } from 'class-validator';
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

export class CreateAssistantDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  model: string;

  @IsString()
  @IsOptional()
  botModel: string;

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

  @IsString()
  @IsOptional()
  AIMessage?: string;

  @IsOptional()
  default_values?: any;

  @IsOptional()
  params?: any[];

  @IsOptional()
  isFormEnabled?: boolean;

  @IsOptional()
  suggestions?: any[];
}

