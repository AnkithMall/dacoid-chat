import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { SupabaseService } from './supabase.service';  // Import your Supabase service

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authorization token is missing');
    }

    const token = authHeader.split(' ')[1]; // Extract the token from the 'Bearer token' format
    //console.log('Authorization Header:', authHeader);
    //console.log('Extracted Token:', token);

    const { user, error } = await this.supabaseService.getUser(token); // Validate token using Supabase service
    // console.log("user =>",user);
    // console.log("error =>",error);
    // console.log("user =>",user);
    // console.log("error =>",error);
    if (error || !user){
      throw new UnauthorizedException('Invalid token');
    }

    // Attach user information to the request object
    request['user'] = {
      id: user.id,
      email: user.email,
      account_id: user.user_metadata?.account_id || user.app_metadata?.account_id,
      role: user.user_metadata?.role || user.app_metadata?.role
    };

    return true;
  }
}
