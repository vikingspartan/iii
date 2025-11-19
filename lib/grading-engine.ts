import { supabaseAdmin } from './supabase';

/**
 * Calculates the "III Integrity Score" for a company based on the Three Pillars.
 * Updates the company record in the database with the new score.
 */
export async function calculateIntegrityScore(companyId: string): Promise<number> {
  console.log(`Calculating Integrity Score for: ${companyId}`);

  // 1. Fetch Company Status
  const { data: company, error: companyError } = await supabaseAdmin
    .from('companies')
    .select('status')
    .eq('id', companyId)
    .single();

  if (companyError || !company) {
    console.error(`Error fetching company: ${companyError?.message}`);
    return 0;
  }

  // PENALTY: If 'Flagged', score is immediately 0.
  if (company.status === 'Flagged') {
    console.log('Company is Flagged. Score: 0');
    await updateCompanyGrade(companyId, 0);
    return 0;
  }

  // 2. Fetch Records (Reviews)
  const { data: records, error: recordsError } = await supabaseAdmin
    .from('records')
    .select('rating, is_verified_human, status, id')
    .eq('company_id', companyId);

  if (recordsError) {
    console.error(`Error fetching records: ${recordsError.message}`);
    return 0;
  }

  const publishedRecords = records.filter(r => r.status === 'Published' || r.status === 'Admin_Override');
  const totalRecords = records.length;

  // 3. Fetch Disputes
  // We need to find disputes related to these records.
  // Note: In a larger system, we might query disputes directly with a join, but let's keep it simple.
  const recordIds = records.map(r => r.id);
  let disputesResolvedCount = 0;
  let totalDisputes = 0;

  if (recordIds.length > 0) {
      const { data: disputes, error: disputesError } = await supabaseAdmin
        .from('disputes')
        .select('status')
        .in('record_id', recordIds);
        
      if (!disputesError && disputes) {
          totalDisputes = disputes.length;
          disputesResolvedCount = disputes.filter(d => d.status === 'Resolved').length;
      }
  }


  // --- PILLAR I: Sentiment Score (40%) ---
  // Based on average rating of 'Published' records.
  // If no published records, neutral score (50)? Or 0? Let's assume 50 for neutral start or 0 if truly empty.
  // Let's go with 0 if no records to encourage verification.
  let averageRating = 0;
  if (publishedRecords.length > 0) {
    const sumRating = publishedRecords.reduce((acc, r) => acc + (r.rating || 0), 0);
    averageRating = sumRating / publishedRecords.length;
  }
  const pillar1Score = averageRating;

  // --- PILLAR II: Human Verification Rate (30%) ---
  // Ratio of `is_verified_human` vs total records.
  let humanRatio = 0;
  if (totalRecords > 0) {
    const verifiedCount = records.filter(r => r.is_verified_human).length;
    humanRatio = (verifiedCount / totalRecords) * 100; // 0-100
  }
  const pillar2Score = humanRatio;

  // --- PILLAR III: Resolution Rate (30%) ---
  // % of disputes resolved.
  // If no disputes, perfect score (100) - innocent until proven guilty.
  let resolutionRate = 100;
  if (totalDisputes > 0) {
    resolutionRate = (disputesResolvedCount / totalDisputes) * 100;
  }
  const pillar3Score = resolutionRate;


  // --- FINAL CALCULATION ---
  const weightedScore = (pillar1Score * 0.4) + (pillar2Score * 0.3) + (pillar3Score * 0.3);
  const finalGrade = Math.round(Math.max(0, Math.min(100, weightedScore)));

  console.log(`Scores - P1(Sentiment): ${pillar1Score.toFixed(1)}, P2(Human): ${pillar2Score.toFixed(1)}, P3(Resolution): ${pillar3Score.toFixed(1)}`);
  console.log(`Final Grade: ${finalGrade}`);

  // Update Database
  await updateCompanyGrade(companyId, finalGrade);

  return finalGrade;
}

async function updateCompanyGrade(companyId: string, grade: number) {
  const { error } = await supabaseAdmin
    .from('companies')
    .update({ iii_grade: grade, updated_at: new Date().toISOString() })
    .eq('id', companyId);

  if (error) {
    console.error(`Failed to update grade for ${companyId}: ${error.message}`);
  }
}

