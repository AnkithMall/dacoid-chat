import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase;

  constructor() {
    this.supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  }

  async getUser(token: string) {
    const {  data: { user }, error } = await this.supabase.auth.getUser(token);
    return {user,error};
  }
}
