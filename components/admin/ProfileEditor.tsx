'use client';

import { updateProfileAction } from '@/app/admin/actions';
import { createSupabaseBrowserClient } from '@/lib/supabase/supabase-browser';
import { useState } from 'react';

interface ProfileFormProps {
  profile: {
    id: string;
    full_name: string;
    headline: string;
    bio: string | null;
    email: string;
    phone_no: string | null;
    location: string | null;
    resume_url: string | null;
  };
}

export default function ProfileEditorForm({ profile }: ProfileFormProps) {
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  // Simpan file langsung di state React saat dipilih
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const formData = new FormData(e.currentTarget);

      // Cek langsung dari state selectedFile
      if (selectedFile && selectedFile.size > 0) {
        const supabase = createSupabaseBrowserClient();
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `CV_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('document')
          .upload(fileName, selectedFile, {
            cacheControl: '3600',
            upsert: true,
          });

        if (uploadError) {
          setStatus({ type: 'error', text: 'Gagal upload CV: ' + uploadError.message });
          setLoading(false);
          return;
        }

         if (profile.resume_url && profile.resume_url.includes('/document/')) {
          const oldFilePathWithQuery = profile.resume_url.split('/document/')[1];
          const oldFileName = oldFilePathWithQuery.split('?')[0]; // Buang query '?download=...'

          if (oldFileName && oldFileName !== fileName) {
            await supabase.storage.from('document').remove([oldFileName]);
          }
        }

        const { data: publicUrlData } = supabase.storage
          .from('document')
          .getPublicUrl(fileName);

        const newResumeUrl = `${publicUrlData.publicUrl}?download=CV_Samuel.pdf`;
        formData.set('currentResumeUrl', newResumeUrl);
      }

       
      const result = await updateProfileAction(formData);
      setStatus({
        type: result.success ? 'success' : 'error',
        text: result.message,
      });

      if (result.success) {
        setSelectedFile(null);
      }
    } catch (err: any) {
      setStatus({
        type: 'error',
        text: err?.message || 'Terjadi kesalahan saat mengunggah file.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="hidden" name="id" value={profile.id} />
      <input type="hidden" name="currentResumeUrl" value={profile.resume_url || ''} />

      {status && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            status.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
              : 'border-red-500/40 bg-red-500/10 text-red-400'
          }`}
        >
          {status.text}
        </div>
      )}

      {/* ... input fullName, headline, email, phoneNo, location, bio tetap sama ... */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-300">Nama Lengkap</label>
          <input
            type="text"
            name="fullName"
            defaultValue={profile.full_name}
            required
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300">Headline / Jabatan</label>
          <input
            type="text"
            name="headline"
            defaultValue={profile.headline}
            required
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300">Email Kontak</label>
          <input
            type="email"
            name="email"
            defaultValue={profile.email}
            required
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300">No. WhatsApp (Format 628...)</label>
          <input
            type="text"
            name="phoneNo"
            defaultValue={profile.phone_no || ''}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300">Lokasi</label>
        <input
          type="text"
          name="location"
          defaultValue={profile.location || ''}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300">Bio Singkat</label>
        <textarea
          name="bio"
          rows={3}
          defaultValue={profile.bio || ''}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-cyan-500 focus:outline-none"
        />
      </div>

      {/* Input File CV menggunakan onChange state */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
        <label className="block text-sm font-medium text-slate-300">
          Upload File CV Baru (PDF)
        </label>
        <p className="mt-0.5 text-xs text-slate-400">
          File saat ini: <span className="text-cyan-400 break-all">{profile.resume_url || 'Belum ada'}</span>
        </p>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          className="mt-2 block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cyan-400 hover:file:bg-cyan-500/20"
        />
        {selectedFile && (
          <p className="mt-2 text-xs text-emerald-400">
            Siap diunggah: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-cyan-500 px-6 py-2.5 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
      </button>
    </form>
  );
}
