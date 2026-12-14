import { supabase } from "@/lib/supabase";
import { Profile } from "@/types/profile";
import { unstable_cache } from 'next/cache';



export class ProfileRepository {
  static getProfile = unstable_cache(
    async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          fullName:full_name,
          headline,
          bio,
          email,
          location,
          resumeUrl:resume_url,
          socials,
          phoneNo:phone_no
        `)
        .limit(1)
        .single();

      if (error) {
        console.error('Error fetching profile:', error.message);
        return null;
      }

      return data as Profile;
    },
    ['profile-data'], // Kunci unik cache untuk data profil
    { revalidate: 3600 } // Cache berlaku selama 1 jam (3600 detik)
  );
}

//  export class ProfileRepository {
//  static async getProfile(): Promise<Profile |null>{
//     'use cache';

//     const { data, error } = await supabase
//       .from('profiles')
//       .select(`
//         id,
//         fullName:full_name,
//         headline,
//         bio,
//         email,
//         location,
//         resumeUrl:resume_url,
//         socials,
//         phoneNo: phone_no
//       `)
//       .limit(1)
//       .single();

//     if (error) {
//       console.error('Error fetching profile:', error.message);
//       return null;
//     }

//     return data as Profile;
//   }

//  }


