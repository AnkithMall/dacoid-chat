import { Injectable } from '@nestjs/common';
import mailgun from 'mailgun-js';
import * as fs from 'fs';

@Injectable()
export class FeedbackService {
    private mailgunClient;

    constructor() {
        this.mailgunClient = mailgun({
            apiKey: process.env.MAILGUN_API_KEY || 'your-api-key-here',
            domain: process.env.MAILGUN_DOMAIN || 'your-domain-here',
        });
    }

    async submitFeedback(name: string, email: string, feedback: string, images?: Array<Express.Multer.File>) {
        try {
            await this.sendFeedbackEmail(name, email, feedback, images);
            return { success: true };
        } catch (error) {
            console.error('Error submitting feedback:', error);
            throw new Error('Failed to submit feedback');
        }
    }

    private async sendFeedbackEmail(name: string, email: string, feedback: string, images?: Array<Express.Multer.File>) {
        const data: any = {
            from: process.env.MAILGUN_USER,
            to: ['shorya@dacoid.com'],
            subject: 'New Feedback Received',
            html: `
                <h2>New Feedback Received</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Feedback:</strong></p>
                <p>${feedback.replace(/\n/g, '<br>')}</p>
                <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
            `,
        };

        // If there's an image, attach it to the email
        if (images && images.length > 0) {
            data.attachment = [];
            images.forEach(image => {
                console.log('Image received in sendFeedbackEmail:', { path: image.path, originalname: image.originalname, mimetype: image.mimetype });
                const stats = fs.statSync(image.path);
                const attachment = new this.mailgunClient.Attachment({
                    data: fs.createReadStream(image.path),
                    filename: image.originalname,
                    contentType: image.mimetype,
                    knownLength: stats.size,
                });
                data.attachment.push(attachment);
            });
            console.log('Attachment objects added to data:', data.attachment);
        }

        try {
            await this.mailgunClient.messages().send(data);
            
            // Clean up the uploaded files after sending
            if (images && images.length > 0) {
                images.forEach(image => {
                    fs.unlinkSync(image.path);
                });
            }
            
            return { success: true };
        } catch (error) {
            console.error('Error sending feedback email:', error);
            // Clean up the uploaded files in case of error
            if (images && images.length > 0) {
                images.forEach(image => {
                    fs.unlinkSync(image.path);
                });
            }
            return { success: false };
        }
    }
} 