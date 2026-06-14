import { Module } from '@nestjs/common';
import { InviteMemberService } from './invite_member.service';
import { InviteMemberController } from './invite_member.controller';
import { AuthModule } from '../auth/auth.module';
@Module({
  imports:[AuthModule],
  controllers: [InviteMemberController],
  providers: [InviteMemberService],
})
export class InviteMemberModule {}
