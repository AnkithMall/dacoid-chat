import { Test, TestingModule } from '@nestjs/testing';
import { InviteMemberController } from './invite_member.controller';
import { InviteMemberService } from './invite_member.service';

describe('InviteMemberController', () => {
  let controller: InviteMemberController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InviteMemberController],
      providers: [InviteMemberService],
    }).compile();

    controller = module.get<InviteMemberController>(InviteMemberController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
