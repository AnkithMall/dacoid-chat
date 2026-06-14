 import { Controller, Post, Body } from '@nestjs/common';
import { WaitlistService } from './waitlist.service';

@Controller('waitlist')
export class WaitlistController {
    constructor(private readonly waitlistService: WaitlistService) {}

    @Post()
    async addToWaitlist(
        @Body('name') name: string,
        @Body('email') email: string,
        @Body('website') website?: string
    ) {
        try {
            const result = await this.waitlistService.addToWaitlist(name, email, website);
            return { success: true, data: result };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }
}