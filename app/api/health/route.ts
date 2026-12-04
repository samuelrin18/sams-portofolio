import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

// Memaksa endpoint ini selalu mengeksekusi kueri ke Supabase (tanpa cache)
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Kueri SELECT ringan ke tabel profiles
    const { error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);

    if (error) {
      return NextResponse.json(
        { status: 'error', message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: 'ok',
      message: 'Supabase is active',
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err.message },
      { status: 500 }
    );
  }
}
