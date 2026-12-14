import { supabase } from '@/lib/supabase';
import { Technicalskill } from '@/types/technicalskill';
import { unstable_cache } from 'next/cache';

export class SkillRepository {
  static findAll = unstable_cache(
  async (): Promise<Technicalskill[]> => {
    // 'use cache';

    const { data, error } = await supabase
      .from('skills')
      .select('category, items')
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Error fetching skills:', error.message);
      return [];
    }

    return data as Technicalskill[];
  },
   ['technical-all'], // Kunci unik cache
    { revalidate: 3600 } // Cache berlaku 1 jam (3600 detik)
  )
  
}

