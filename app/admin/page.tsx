import { createSupabaseServerClient } from '@/lib/supabase/supabase-server';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

// 1. Komponen yang mengakses cookies & auth ditaruh terpisah
async function AdminContent() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Server Action untuk Logout
  async function handleLogout() {
    'use server';
    const supabaseServer = await createSupabaseServerClient();
    await supabaseServer.auth.signOut();
    redirect('/login');
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Portfolio Admin CMS</h1>
          <p className="text-sm text-slate-400">Login sebagai: {user.email}</p>
        </div>
        <form action={handleLogout}>
          <button
            type="submit"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-red-500 hover:text-red-400 transition"
          >
            Logout
          </button>
        </form>
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <p className="text-cyan-400 font-medium">
          Autentikasi berhasil! Di Tahap 3 kita akan menambahkan statistik pengunjung & form edit konten di halaman ini.
        </p>
      </div>
    </div>
  );
}

// 2. Halaman utama membungkus <AdminContent /> di dalam <Suspense>
export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 p-8 text-slate-200">
      <Suspense fallback={<div className="mx-auto max-w-5xl text-slate-400">Memuat halaman...</div>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}
