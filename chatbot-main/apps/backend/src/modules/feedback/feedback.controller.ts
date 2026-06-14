import { Controller, Post, Body, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { FeedbackService } from './feedback.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('feedback')
export class FeedbackController {
    constructor(private readonly feedbackService: FeedbackService) {}

    @Post()
    @UseInterceptors(
        FilesInterceptor('images', 10, {
            fileFilter: (req, file, cb) => {
                if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
                    return cb(new Error('Only image files are allowed!'), false);
                }
                cb(null, true);
            },
            limits: {
                fileSize: 5 * 1024 * 1024, // 5MB limit per file
            },
            storage: diskStorage({
                destination: './uploads/feedback', // Temporary directory for uploads
                filename: (req, file, cb) => {
                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                    cb(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
                },
            }),
        }),
    )
    async submitFeedback(
        @Body('name') name: string,
        @Body('email') email: string,
        @Body('feedback') feedback: string,
        @UploadedFiles() images?: Array<Express.Multer.File>,
    ) {
        return this.feedbackService.submitFeedback(name, email, feedback, images);
    }
} 