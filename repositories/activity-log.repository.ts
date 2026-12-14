import { supabase } from '@/lib/supabase';
import { CreateActivityLogDTO } from '@/types/activityLog';

export class ActivityLogRepository {
  static async create(dto: CreateActivityLogDTO): Promise<void> {
    const { error } = await supabase.from('activity_logs').insert({
      event_type: dto.eventType,
      page_path: dto.pagePath || '/',
      user_agent: dto.userAgent || null,
      country: dto.country || null,
      referrer: dto.referrer || null,
    });

    if (error) {
      console.error('Failed to insert activity log:', error.message);
    }
  }
}
