import { Test, TestingModule } from '@nestjs/testing';
import { InviteMemberService } from './invite_member.service';

describe('InviteMemberService', () => {
  let service: InviteMemberService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InviteMemberService],
    }).compile();

    service = module.get<InviteMemberService>(InviteMemberService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
