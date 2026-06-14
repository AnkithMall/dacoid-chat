export class CreateVersionDto {
  botId: string;
  snapshot: Record<string, any>;
  createdBy: string;
  createdAt: Date;
}
