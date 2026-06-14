import { IsString, IsOptional, IsBoolean, ValidateIf } from 'class-validator';

export class CreateBotDto {
  account: string;
  name: string;
  description: string;
  botModel: string;
  previewTitle: string;
  previewDescription: string;
  default_values: { name: string };
  params: { name: string; field_name: string }[];
  isFormEnabled: boolean;
  functions: {
    name: string;
    function_type: string;
    url: string;
    predefined_msg: string;
    // fields: { [key: string]: any };
    fields:{}[]; // wrong type
    description: string;
    variables: {
      variableName: string;
      variableDescription: string;
    }[];
  }[];
  firstMessage: string = '';
  suggestions: { suggestion: string }[];
  creation_date: Date;
  last_updated: Date;
  tools: { tool_name: string; tool_detail: {} }[];
  vector_store?: {
    name: string;
    id: string;
    files: {
      file_name: string;
      file_id: string;
    }[];
  };
}
