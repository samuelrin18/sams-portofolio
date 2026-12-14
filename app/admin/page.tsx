import ProfileEditorForm from '@/components/admin/ProfileEditor';
import { createSupabaseServerClient } from '@/lib/supabase/supabase-server';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { connection } from 'next/server';


// 1. Komponen dinamis yang membaca cookies & database
async function AdminContent() {
  await connection(); 
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .limit(1)
    .single();

  const { count: pageViewCount } = await supabase
    .from('activity_logs')
    .select('*', { count: 'exact', head: true })
    .eq('event_type', 'PAGE_VIEW');

  const { count: downloadCvCount } = await supabase
    .from('activity_logs')
    .select('*', { count: 'exact', head: true })
    .eq('event_type', 'DOWNLOAD_CV');

  const { data: recentLogs } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  async function handleLogout() {
    'use server';
    const supabaseServer = await createSupabaseServerClient();
    await supabaseServer.auth.signOut();
    redirect('/login');
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Portfolio Admin CMS</h1>
          <p className="text-sm text-slate-400">Login sebagai: {user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-cyan-400 hover:text-cyan-400 transition"
          >
            Lihat Website ↗
          </a>
          <form action={handleLogout}>
            <button
              type="submit"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/20 transition"
            >
              Logout
            </button>
          </form>
        </div>
      </div>

      {/* Kartu Statistik */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <p className="text-sm font-medium text-slate-400">Total Kunjungan Halaman</p>
          <p className="mt-2 text-4xl font-bold text-white">{pageViewCount || 0}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <p className="text-sm font-medium text-slate-400">Total Download CV</p>
          <p className="mt-2 text-4xl font-bold text-cyan-400">{downloadCvCount || 0}</p>
        </div>
      </section>

      {/* Form Edit Profil & Upload CV */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Edit Profil & File CV</h2>
        {profile ? (
          <ProfileEditorForm profile={profile} />
        ) : (
          <p className="text-sm text-slate-400">Data profil tidak ditemukan.</p>
        )}
      </section>

      {/* Tabel Log Aktivitas Terbaru */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">10 Aktivitas Pengunjung Terbaru</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="pb-3">Event</th>
                <th className="pb-3">Negara</th>
                <th className="pb-3">Sumber (Referrer)</th>
                <th className="pb-3">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentLogs?.map((log) => (
                <tr key={log.id}>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        log.event_type === 'DOWNLOAD_CV'
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {log.event_type}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300">{log.country || '-'}</td>
                  <td className="py-3 text-slate-400 truncate max-w-[200px]">{log.referrer || 'Direct'}</td>
                  <td className="py-3 text-slate-400">
                    {new Date(log.created_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </td>
                </tr>
              ))}
              {(!recentLogs || recentLogs.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-slate-500">
                    Belum ada aktivitas tercatat.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// 2. Halaman utama membungkus komponen dinamis dengan <Suspense>
export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 p-6 md:p-10 text-slate-200">
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl py-20 text-center text-slate-400">
            Memuat dashboard admin...
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </main>
  );
}
