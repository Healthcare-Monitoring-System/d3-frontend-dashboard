import { apiFetch } from './http';
import type { Doctor } from '@/lib/types/staff';

export async function getDoctors(): Promise<Doctor[]> {
  return apiFetch<Doctor[]>('/doctors');
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  try {
    return await apiFetch<Doctor>(`/doctors/${id}`);
  } catch (err) {
    if ((err as Error).message?.includes('404')) return null;
    throw err;
  }
}
