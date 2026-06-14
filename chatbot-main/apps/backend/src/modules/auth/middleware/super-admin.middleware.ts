import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SupabaseService } from '../supabase.service';

@Injectable()
export class SuperAdminMiddleware implements NestMiddleware {
  constructor(private readonly supabaseService: SupabaseService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // console.log('Headers:', req.headers);
    // console.log('Authorization header:', req.headers.authorization);
    
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      // console.log('No authorization header found');
      throw new UnauthorizedException('No authorization token provided');
    }

    const token = authHeader.split(' ')[1];
    console.log('Extracted token:', token ? 'Token exists' : 'No token');
    
    try {
      // Verify the token and get the user using SupabaseService
      const { user, error } = await this.supabaseService.getUser(token);
      console.log('Supabase response:', { user: user ? 'User exists' : 'No user', error });

      if (error || !user) {
        console.log('Invalid token or no user:', error);
        throw new UnauthorizedException('Invalid token');
      }

      // Check if user is super admin in user_metadata
      const isSuperAdmin = user.user_metadata?.is_super_admin === true;
      console.log('Is super admin:', isSuperAdmin);

      if (!isSuperAdmin) {
        console.log('User is not a super admin');
        throw new UnauthorizedException('Access denied. Super admin privileges required.');
      }

      // Add user information to the request object in the same format as AuthGuard
      req['user'] = {
        id: user.id,
        email: user.email,
        account_id: user.user_metadata?.account_id || user.app_metadata?.account_id,
        role: user.user_metadata?.role || user.app_metadata?.role,
        is_super_admin: user.user_metadata?.is_super_admin
      };
      console.log('User added to request:', req['user']);

      next();
    } catch (error) {
      console.log('Middleware error:', error);
      throw new UnauthorizedException(error.message);
    }
  }
} 