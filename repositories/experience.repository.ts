// import { experiencesData } from '@/data/experiences';
// import { unstable_cache } from 'next/cache';

import { supabase } from '@/lib/supabase';
import { Experience } from '@/types/experiences';
import { unstable_cache } from 'next/cache';


// export class ExperienceRepository {
//   static async findAll(): Promise<Experience[]> {
//     'use cache'; // <-- Tambahkan baris ini agar hasil kueri di-cache saat prerendering

//     const { data, error } = await supabase
//       .from('experiences')
//       .select('role, company, period, description, responsibilities, technologies')
//       .order('sort_order', { ascending: false });

//     if (error) {
//       console.error('Error fetching experiences:', error.message);
//       return [];
//     }

//     return data as Experience[];
//   }
// }

export class ExperienceRepository {
  static findAll = unstable_cache(
    async (): Promise<Experience[]> => {
      const { data, error } = await supabase
        .from('experiences')
        .select('role, company, period, description, responsibilities, technologies')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Error fetching experiences:', error.message);
        return [];
      }

      return data as Experience[];
    },
    ['experiences-all'], // Kunci unik cache
    { revalidate: 3600 } // Cache berlaku 1 jam (3600 detik)
  );
}
