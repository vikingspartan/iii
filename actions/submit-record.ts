'use server'

import { supabaseAdmin } from '@/lib/supabase';
import { analyzeContent } from '@/lib/turing-engine';
import { calculateIntegrityScore } from '@/lib/grading-engine';
import { revalidatePath } from 'next/cache';

export async function submitRecord(formData: FormData) {
    const companyId = formData.get('companyId') as string;
    const title = formData.get('title') as string;
    const body = formData.get('body') as string;
    const rating = parseInt(formData.get('rating') as string);

    if (!companyId || !title || !body) {
        return { success: false, message: "Missing required fields." };
    }

    // 1. Run Turing Engine Analysis
    const { score: aiScore, reasons } = await analyzeContent(body);
    console.log(`Turing Engine Analysis for record: Score ${aiScore} (${reasons.join(', ')})`);

    // 2. Determine Status & Verification
    let status: 'Quarantined' | 'Published' | 'Pending_Audit' = 'Pending_Audit';
    let isVerifiedHuman = false;

    if (aiScore > 0.80) {
        status = 'Quarantined';
        // Note: In a real system we might log the 'reason' for quarantine internally
    } else if (aiScore < 0.20) {
        status = 'Published';
        isVerifiedHuman = true;
    } else {
        status = 'Published'; // Let's publish "Maybe" records but not verify them as human? 
        // OR per prompt: "Else: Status = 'Pending_Audit'".
        // "Pending_Audit" usually means it's not visible yet.
        status = 'Pending_Audit';
    }
    
    // NOTE: Prompt Step 2.2 says "Else: Status = 'Pending_Audit'". 
    // So mid-range scores (0.2-0.8) are held for review.

    // 3. Insert Record
    const { error } = await supabaseAdmin.from('records').insert({
        company_id: companyId,
        title,
        body,
        rating,
        is_verified_human: isVerifiedHuman,
        ai_probability_score: aiScore,
        status
    });

    if (error) {
        console.error("Submission Error:", error);
        return { success: false, message: "Database Error." };
    }

    // 4. Update Company Score (if published immediately)
    if (status === 'Published') {
        await calculateIntegrityScore(companyId);
    }
    
    revalidatePath(`/company/${companyId}`); // Assuming we will have this route
    return { success: true, status, aiScore };
}

