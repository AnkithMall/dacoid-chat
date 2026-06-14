import { IsString } from 'class-validator';

export class CreateRunDto {
  @IsString()
  asst_id: string;
}
