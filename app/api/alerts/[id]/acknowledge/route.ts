import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Uses the service role key server-side so RLS is bypassed for this write.
// The anon key (NEXT_PUBLIC_) is intentionally NOT used here.
const adminSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const { error } = await adminSupabase
    .from('alerts')
    .update({ acknowledged: true })
    .eq('id', Number(id));

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
