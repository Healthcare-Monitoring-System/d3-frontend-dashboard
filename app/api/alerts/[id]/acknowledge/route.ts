import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Supabase admin credentials are not configured.' },
      { status: 500 },
    );
  }

  // Uses the service role key server-side so RLS is bypassed for this write.
  // The anon key (NEXT_PUBLIC_) is intentionally NOT used here.
  const adminSupabase = createClient(supabaseUrl, serviceRoleKey);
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
