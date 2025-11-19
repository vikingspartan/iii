'use server'

import { supabaseAdmin } from '@/lib/supabase';
import Papa from 'papaparse';
import { calculateIntegrityScore } from '@/lib/grading-engine';

const FLAGGED_KEYWORDS = ['crypto', 'whatsapp', 'investment', 'forex', 'telegram', 'mining', 'bitcoin'];

export async function ingestCSV(formData: FormData) {
  const file = formData.get('csvFile') as File;
  if (!file) {
    return { success: false, message: 'No file uploaded.' };
  }

  const text = await file.text();
  
  // Parse CSV
  const { data, errors } = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (errors.length > 0) {
    return { success: false, message: `CSV Parsing Error: ${errors[0].message}` };
  }

  let importedCount = 0;
  let quarantinedCount = 0;
  const companiesToUpdate = new Set<string>();

  for (const row of data as any[]) {
    // Expected cols: domain, date, rating, text, email (optional)
    const { domain, rating, text, email } = row;

    if (!domain || !text) continue;

    // 1. Find or Create Company
    let companyId: string | null = null;

    // Try to find
    const { data: existingCompany } = await supabaseAdmin
      .from('companies')
      .select('id, status')
      .eq('domain', domain)
      .single();

    if (existingCompany) {
      companyId = existingCompany.id;
    } else {
      // Create new
      const { data: newCompany, error: createError } = await supabaseAdmin
        .from('companies')
        .insert({
          name: domain, // Use domain as name initially
          domain: domain,
          status: 'Unclaimed',
        })
        .select()
        .single();
      
      if (createError) {
          console.error(`Failed to create company ${domain}: ${createError.message}`);
          continue;
      }
      companyId = newCompany.id;
    }

    // 2. Auto-detect keywords for immediate flagging
    const lowerText = text.toLowerCase();
    const isFlagged = FLAGGED_KEYWORDS.some(keyword => lowerText.includes(keyword));
    
    if (isFlagged) {
        // Also Flag the company if it's a serious infraction? 
        // For now, just flag the company if it isn't already
        if (existingCompany?.status !== 'Flagged') {
             await supabaseAdmin.from('companies').update({ status: 'Flagged' }).eq('id', companyId);
        }
    }

    // 3. Insert Record
    const recordStatus = 'Quarantined'; // Safety First
    
    await supabaseAdmin.from('records').insert({
        company_id: companyId,
        title: 'Imported Review',
        body: text,
        rating: parseInt(rating) || 0,
        is_verified_human: false, // Default for imports
        ai_probability_score: 0.5, // Unknown
        status: recordStatus,
    });

    importedCount++;
    quarantinedCount++; // All imports start as Quarantined
    companiesToUpdate.add(companyId);
  }

  // Re-run grading for affected companies (background-ish)
  for (const companyId of companiesToUpdate) {
      await calculateIntegrityScore(companyId);
  }

  return { 
      success: true, 
      message: `Imported ${importedCount} records. ${quarantinedCount} Quarantined.` 
  };
}

