'use server';

import { createSupabaseServerClient } from '@/lib/supabase/supabase-server';
import { revalidatePath } from 'next/cache';

export async function updateProfileAction(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  // 1. Pastikan user benar-benar terautentikasi
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: 'Unauthorized' };
  }

  const id = formData.get('id') as string;
  const fullName = formData.get('fullName') as string;
  const headline = formData.get('headline') as string;
  const bio = formData.get('bio') as string;
  const email = formData.get('email') as string;
  const phoneNo = formData.get('phoneNo') as string;
  const location = formData.get('location') as string;
  let resumeUrl = formData.get('currentResumeUrl') as string;

  // 2. Cek apakah ada file CV PDF baru yang diunggah
  const cvFile = formData.get('cvFile') as File | null;
  if (cvFile && cvFile.size > 0) {
    const fileExt = cvFile.name.split('.').pop();
    const fileName = `CV_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('document')
      .upload(fileName, cvFile, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      return { success: false, message: 'Gagal upload File CV: ' + uploadError.message };
    }

    // Ambil URL publik dan tambahkan ?download= agar langsung terunduh saat diklik pengunjung
    const { data: publicUrlData } = supabase.storage
      .from('document')
      .getPublicUrl(fileName);

    resumeUrl = `${publicUrlData.publicUrl}?download=CV_Samuel.pdf`;
  }

  // 3. Update data ke tabel profiles
  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      headline,
      bio,
      email,
      phone_no: phoneNo,
      location,
      resume_url: resumeUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (updateError) {
    return { success: false, message: 'Gagal update profil: ' + updateError.message };
  }

  // 4. Refresh cache halaman utama agar perubahan langsung tampil
  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true, message: 'Profil & CV berhasil diperbarui!' };
}
