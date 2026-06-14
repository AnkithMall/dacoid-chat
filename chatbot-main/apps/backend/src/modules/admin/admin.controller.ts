import { Controller, Get, Post, Query, Body, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async getUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search?: string,
    @Query('emailConfirmed') emailConfirmed?: boolean,
    @Query('isBanned') isBanned?: boolean,
    @Query('sortBy') sortBy: string = 'created_at',
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC' = 'DESC',
  ) {
    return this.adminService.getUsers(
      page,
      limit,
      search,
      emailConfirmed,
      isBanned,
      sortBy,
      sortOrder
    );
  }

  @Post('users/ban')
  async banUser(
    @Body('userId') userId: string,
    @Body('banUntil') banUntil?: Date,
  ) {
    return this.adminService.banUser(userId, banUntil);
  }

  @Post('users/unban')
  async unbanUser(
    @Body('userId') userId: string,
  ) {
    return this.adminService.unbanUser(userId);
  }

  @Post('users/toggle-admin')
  async toggleAdminStatus(
    @Body('userId') userId: string,
    @Body('makeAdmin') makeAdmin: boolean,
  ) {
    console.log('Controller received:', { userId, makeAdmin }); // Debug log
    await this.adminService.toggleAdminStatus(userId, makeAdmin);
    return { success: true };
  }

  @Get('waitlist')
  async getWaitlist(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search?: string,
    @Query('sortBy') sortBy: string = 'created_at',
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC' = 'DESC',
  ) {
    return this.adminService.getWaitlist(
      page,
      limit,
      search,
      sortBy,
      sortOrder
    );
  }
} 