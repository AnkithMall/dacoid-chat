import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import mailgun from 'mailgun-js';

@Injectable()
export class WaitlistService {
    private supabase;
    private mailgunClient;

    constructor() {
        this.supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
        this.mailgunClient = mailgun({
            apiKey: process.env.MAILGUN_API_KEY || 'your-api-key-here',
            domain: process.env.MAILGUN_DOMAIN || 'your-domain-here',
        });
    }

    async addToWaitlist(name: string, email: string, website?: string) {
        try {
            const { data, error } = await this.supabase
                .from('waitlist')
                .insert([{ name, email, website: website || null }])
                .select();

            if (error) throw error;

            await Promise.all([
                this.sendAdminNotificationEmail(name, email, website),
                this.sendUserConfirmationEmail(name, email)
            ]);

            return { success: true, data };
        } catch (error) {
            console.error('Error adding to waitlist:', error);
            throw new Error('Failed to add to waitlist');
        }
    }

    private async sendAdminNotificationEmail(name: string, email: string, website?: string) {
        const data = {
            from: process.env.MAILGUN_USER,
            to: ['shorya@dacoid.com'],
            subject: 'New Waitlist Signup',
            html: `
                <h2>New Waitlist Signup</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Website:</strong> ${website || 'Not provided'}</p>
                <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
            `,
        };

        try {
            await this.mailgunClient.messages().send(data);
            return { success: true };
        } catch (error) {
            console.error('Error sending admin notification:', error);
            return { success: false };
        }
    }

    private async sendUserConfirmationEmail(name: string, email: string) {
        const data = {
            from: process.env.MAILGUN_USER,
            to: [email],
            subject: 'Welcome to Our Waitlist!',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Welcome to Our Waitlist!</h2>
                    <p>Dear ${name},</p>
                    <p>Thank you for joining our waitlist! We're excited to have you on board.</p>
                    <p>We'll keep you updated on our progress and notify you as soon as we launch.</p>
                    <p>In the meantime, if you have any questions, feel free to reply to this email.</p>
                    <br/>
                    <p>Best regards,</p>
                    <p>Team Dacoid</p>
                </div>
            `,
        };

        try {
            await this.mailgunClient.messages().send(data);
            return { success: true };
        } catch (error) {
            console.error('Error sending user confirmation:', error);
            return { success: false };
        }
    }
} 