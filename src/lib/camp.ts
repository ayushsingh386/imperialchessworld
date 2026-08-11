import { supabase } from './supabase';
import type { CampRegistration, CampFormData } from './supabase';

export async function saveCampRegistration(
  form: CampFormData,
  paymentId: string
): Promise<CampRegistration> {
  const { data, error } = await supabase
    .from('camp_registrations')
    .insert({
      parent_name: form.parentName,
      whatsapp: form.whatsapp,
      alternate_number: form.alternateNumber || null,
      email: form.email,
      student_name: form.studentName,
      dob: form.dob,
      gender: form.gender,
      age: form.age ? Number(form.age) : null,
      level: form.level,
      city: form.city,
      chess_experience: form.chessExperience || null,
      preferred_quest: form.preferredQuest || null,
      preferred_timing: form.preferredTiming,
      learning_goals: form.learningGoals ? form.learningGoals.join(', ') : null,
      how_heard: form.howHeard || null,
      device: form.device || null,
      parent_assistance: form.parentAssistance || null,
      info_consent: !!form.infoConsent,
      comm_consent: !!form.commConsent,
      payment_id: paymentId,
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving camp registration to Supabase:', error);
    throw error;
  }
  return data as CampRegistration;
}
