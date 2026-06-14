import { Module } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { SupabaseService } from './supabase.service';

@Module({
  providers: [AuthGuard, SupabaseService],
  exports: [AuthGuard, SupabaseService], // Export them to use in other modules
})
export class AuthModule {}
