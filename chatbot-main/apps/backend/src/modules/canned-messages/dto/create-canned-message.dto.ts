import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCannedMessageDto {
  @IsString()
  @IsNotEmpty()
  triggerText: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  account: string;
}

export class UpdateCannedMessageDto extends CreateCannedMessageDto {}