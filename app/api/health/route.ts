import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { count, error } = await supabase
      .from('patients')
      .select('*', { count: 'exact', head: true });

    if (error) {
      return NextResponse.json({
        ok: true,
        database: { ok: false, error: error.message },
      });
    }

    return NextResponse.json({
      ok: true,
      database: { ok: true, patientCount: count },
    });
  } catch (error) {
    return NextResponse.json({
      ok: true,
      database: {
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to check database',
      },
    });
  }
}
