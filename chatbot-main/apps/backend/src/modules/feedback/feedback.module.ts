import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { FeedbackController } from './feedback.controller';
import { FeedbackService } from './feedback.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const originalExt = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${originalExt}`);
        },
      }),
    }),
  ],
  controllers: [FeedbackController],
  providers: [FeedbackService],
  exports: [FeedbackService],
})
export class FeedbackModule {} 