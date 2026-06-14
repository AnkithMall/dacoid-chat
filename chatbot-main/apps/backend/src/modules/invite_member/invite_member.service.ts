import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

//require('dotenv').config();
// import * as mailgun from 'mailgun-js';
import mailgun from 'mailgun-js';
// const mailgun = new Mailgun(FormData,{
//     apiKey:process.env.MAILGUN_API_KEY
// });

@Injectable()
export class InviteMemberService {
    private supabase;
    private mailgunClient;
    private baseurl;
    constructor() {
        this.supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
        this.baseurl = process.env.FRONTEND_BASE_URL ;
        // Initialize Mailgun client
        // this.mailgunClient = mailgun({
        //     apiKey: process.env.MAILGUN_API_KEY,
        //     domain: process.env.MAILGUN_DOMAIN,
        // });
        console.log(process.env.MAILGUN_API_KEY);
        this.mailgunClient = mailgun({
            apiKey: process.env.MAILGUN_API_KEY || 'your-api-key-here', // Set your API key
            domain: process.env.MAILGUN_DOMAIN || 'your-domain-here', // Set your domain
        });
        //this.mailgunClient =  mailgun.client({username: 'api', key: process.env.MAILGUN_API_KEY || 'key-yourkeyhere'});
    }
    async sendInviteMail(token:string,email:string,name:string){
        console.log("token and email = ",token,' | ',email);
        const inviteLink = `${this.baseurl}/invite?token=${token}&name=${name}`; // Customize invite URL

        const data = {
            from: process.env.MAILGUN_USER,
            to: [email],
            subject: 'You’re invited to join YourApp!',
            html: `Hello,You have been invited to join YourApp! Click the link below to accept your invitation:<br/> <a target="_blank" href="${inviteLink}"> ${inviteLink} </a> <br/> Best,YourApp Team`,
        };

        try {
            const response = await this.mailgunClient.messages().send(data);
            console.log('Invitation email sent:', response);
            return { success: true, message: 'Invitation email sent successfully' };
        } catch (error) {
            console.error('Error sending invitation email:', error);
            throw new Error('Failed to send invitation email');
        }
    }

    async acceptInvite(token:string):Promise<any>{
        const { data, error } = await this.supabase.rpc('accept_invitation', {
            lookup_invitation_token: token,
          });
      
          if (error) {
            throw new Error(`Error accepting invitation: ${error.message}`);
          }
      
          return data;
    }
}
