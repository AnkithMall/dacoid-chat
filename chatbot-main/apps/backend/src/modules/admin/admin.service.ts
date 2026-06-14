import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class AdminService {
  private supabase;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  }

  async getUsers(
    page: number = 1,
    limit: number = 20,
    search?: string,
    emailConfirmed?: boolean,
    isBanned?: boolean,
    sortBy: string = 'created_at',
    sortOrder: 'ASC' | 'DESC' = 'DESC'
  ) {
    try {
      // First get the users
      const { data: usersData, error: usersError } = await this.supabase
        .rpc('get_paginated_users', {
          page_number: page,
          page_size: limit,
          search_term: search,
          email_confirmed: emailConfirmed,
          is_banned: isBanned,
          sort_by: sortBy,
          sort_order: sortOrder
        });

      if (usersError) {
        console.error('Supabase RPC Error:', usersError);
        throw usersError;
      }

      if (!usersData || usersData.length === 0) {
        return {
          users: [],
          total: 0,
          page,
          limit,
          totalPages: 0
        };
      }

      const totalCount = usersData[0].total_count;
      const users = usersData.map(({ total_count, ...user }) => user);

      // Get successful referral counts for all users using the new RPC
      const { data: referralCounts, error: referralError } = await this.supabase
        .rpc('get_user_referral_counts', {
          p_user_ids: users.map(user => user.id)
        });

      if (referralError) {
        console.error('Error fetching referral counts:', referralError);
        throw referralError;
      }

      // Create a map of user_id to referral count
      const referralCountMap = (referralCounts || []).reduce((acc, curr) => {
        acc[curr.user_id] = curr.successful_referrals;
        return acc;
      }, {});

      // Add referral count to each user
      const usersWithReferrals = users.map(user => ({
        ...user,
        successful_referrals: referralCountMap[user.id] || 0
      }));

      return {
        users: usersWithReferrals,
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit)
      };
    } catch (error) {
      console.error('Admin Service Error:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async banUser(userId: string, banUntil?: Date) {
    try {
      const { data, error } = await this.supabase
        .rpc('toggle_user_ban', {
          user_id: userId,
          ban_until: banUntil
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ban User Error:', error);
      throw new Error(`Failed to ban user: ${error.message}`);
    }
  }

  async unbanUser(userId: string) {
    return this.banUser(userId, null);
  }

  async toggleAdminStatus(userId: string, makeAdmin: boolean): Promise<void> {
    try {
      console.log('Toggling admin status:', { userId, makeAdmin }); // Debug log
      const { error } = await this.supabase.rpc('toggle_admin_status', {
        make_admin: makeAdmin,
        user_id: userId
      });

      if (error) {
        console.error('Supabase RPC error:', error); // Debug log
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Error toggling admin status:', error);
      throw new Error(`Failed to update admin status: ${error.message}`);
    }
  }

  async getWaitlist(
    page: number = 1,
    limit: number = 20,
    search?: string,
    sortBy: string = 'created_at',
    sortOrder: 'ASC' | 'DESC' = 'DESC'
  ) {
    try {
      const { data, error } = await this.supabase.rpc('get_paginated_waitlist', {
        page_number: page,
        page_size: limit,
        search_term: search,
        sort_by: sortBy,
        sort_order: sortOrder
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data || data.length === 0) {
        return {
          waitlist: [],
          total: 0,
          page,
          limit,
          totalPages: 0
        };
      }

      const total = data[0].total_count;
      const waitlist = data.map(item => ({
        id: item.id,
        name: item.name,
        email: item.email,
        website: item.website,
        created_at: item.created_at
      }));

      return {
        waitlist,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      console.error('Error in getWaitlist:', error);
      throw error;
    }
  }
} 