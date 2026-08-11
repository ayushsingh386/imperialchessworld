import { supabase } from './supabase';
import type { Enquiry } from './supabase';

export async function saveEnquiry(payload: Enquiry): Promise<Enquiry> {
  const { data, error } = await supabase
    .from('enquiries')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error('Error saving enquiry to Supabase:', error);
    throw error;
  }
  return data as Enquiry;
}
