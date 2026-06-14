import { Controller , Post,Body,UseGuards } from '@nestjs/common';
import { InviteMemberService } from './invite_member.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('invite-member')
export class InviteMemberController {
  constructor(private readonly inviteMemberService: InviteMemberService) {}

  @Post()
  @UseGuards(AuthGuard)
  sendInviteMail(@Body('token') token: string,@Body('email') email:string,@Body('name') name:string,@Body('account') account:string) {
    return this.inviteMemberService.sendInviteMail(token,email,name);
  }

  @Post('/accept-invite')
  @UseGuards(AuthGuard)
  async acceptInvite(@Body('token') token: string) {
    try {
      console.log("token =>",token)
      const result = await this.inviteMemberService.acceptInvite(token);
      return { success: true, data: result };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}
