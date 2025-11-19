'use server'

import { supabaseAdmin } from '@/lib/supabase';
import { calculateIntegrityScore } from '@/lib/grading-engine';
import { revalidatePath } from 'next/cache';

export async function approveRecord(recordId: string, companyId: string) {
  const { error } = await supabaseAdmin
    .from('records')
    .update({ status: 'Published' })
    .eq('id', recordId);

  if (error) {
    console.error(`Error approving record ${recordId}:`, error);
    return { success: false, message: 'Failed to approve.' };
  }

  await calculateIntegrityScore(companyId);
  revalidatePath('/admin/quarantine');
  return { success: true };
}

export async function rejectRecord(recordId: string, companyId: string) {
  const { error } = await supabaseAdmin
    .from('records')
    .delete() // Or set to 'Rejected' if we want to keep history, but prompt said "Delete"
    .eq('id', recordId);

  if (error) {
    console.error(`Error rejecting record ${recordId}:`, error);
    return { success: false, message: 'Failed to reject.' };
  }
  
  // No score recalc needed if deleted (unless count changed significantly affecting ratios, but let's do it to be safe)
  await calculateIntegrityScore(companyId); 
  revalidatePath('/admin/quarantine');
  return { success: true };
}

export async function overrideRecord(recordId: string, companyId: string, originalBody: string) {
  const adminNote = "\n\n[Record Removed by Administrative Order of The Institute - Case #8821].";
  const newBody = originalBody + adminNote;

  const { error } = await supabaseAdmin
    .from('records')
    .update({ 
        status: 'Admin_Override',
        body: newBody
    })
    .eq('id', recordId);

  if (error) {
    console.error(`Error overriding record ${recordId}:`, error);
    return { success: false, message: 'Failed to override.' };
  }

  await calculateIntegrityScore(companyId);
  revalidatePath('/admin/quarantine');
  return { success: true };
}

