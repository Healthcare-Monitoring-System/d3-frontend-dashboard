import { supabase } from '@/lib/supabase';

/**
 * Assign a patient to a doctor in the care_team table.
 * If the patient is already assigned to another doctor, remove the old entry first.
 */
export async function assignPatientToDoctor(
  doctorId: string,
  patientId: string,
): Promise<void> {
  // Remove any existing assignment for this patient
  const { error: delErr } = await supabase
    .from('care_team')
    .delete()
    .eq('patient_id', Number(patientId));

  if (delErr) throw new Error(delErr.message);

  // Insert new assignment
  const { error: insErr } = await supabase
    .from('care_team')
    .insert({
      doctor_id:    Number(doctorId),
      patient_id:   Number(patientId),
      relationship: 'attending',
    });

  if (insErr) throw new Error(insErr.message);
}

/**
 * Remove a patient from a doctor's care team.
 */
export async function removePatientAssignment(patientId: string): Promise<void> {
  const { error } = await supabase
    .from('care_team')
    .delete()
    .eq('patient_id', Number(patientId));

  if (error) throw new Error(error.message);
}
