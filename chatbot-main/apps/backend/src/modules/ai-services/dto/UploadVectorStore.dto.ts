export interface UploadVectorStoreDTO {
    provider: 'openai' | 'gemini' | 'azure';
    assistantId: string;
    files: Express.Multer.File[];
    account?: string;
  }
  