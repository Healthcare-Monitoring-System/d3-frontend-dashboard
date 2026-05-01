import { supabase } from '@/lib/supabase';
import type { Doctor } from '@/lib/types/staff';

// ── raw DB row ─────────────────────────────────────────────────────────────

interface DbDoctor {
  id: number;
  display_name: string;
  email: string | null;
  specialization: string | null;
  avatar_url: string | null;
  created_at: string;
}

// ── mapper ──────────────────────────────────────────────────────

function toDoctor(row: DbDoctor): Doctor {
  return {
    id: String(row.id),
    name: row.display_name,
    email: row.email ?? '',
    role: 'doctor',
    specialization: row.specialization ?? '',
    avatarUrl: row.avatar_url ?? undefined,
    created: row.created_at.split('T')[0],
  };
}

// ── public API ─────────────────────────────────────────────────────────────

export async function getDoctors(): Promise<Doctor[]> {
  const { data, error } = await supabase
    .from('doctors')
    .select('id, display_name, email, specialization, avatar_url, created_at')
    .order('display_name');

  if (error) throw new Error(error.message);

  return (data as DbDoctor[]).map(toDoctor);
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  const { data, error } = await supabase
    .from('doctors')
    .select('id, display_name, email, specialization, avatar_url, created_at')
    .eq('id', Number(id))
    .single();

  if (error) return null;

  return toDoctor(data as DbDoctor);
}
