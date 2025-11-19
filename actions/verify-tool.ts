'use server'

import { verifySocialPost, SocialVerificationStatus } from '@/lib/social-forensics';
import { analyzeMedia } from '@/lib/turing-engine';

export type VerificationResult = {
    type: 'url' | 'image';
    status: 'real' | 'synthetic' | 'uncertain' | 'error';
    score: number; // 0-100 (0=Real, 100=Synthetic)
    details: string[];
    platform?: string;
    metadata?: any;
};

export async function verifyEvidence(formData: FormData): Promise<VerificationResult> {
    const inputType = formData.get('inputType') as string;
    
    // 1. URL Verification
    if (inputType === 'url') {
        const url = formData.get('url') as string;
        if (!url) return { type: 'url', status: 'error', score: 0, details: ["No URL provided."] };

        const { status, platform } = await verifySocialPost(url);
        
        if (status === 'confirmed_live') {
            return {
                type: 'url',
                status: 'real',
                score: 0,
                platform,
                details: ["URL resolves (200 OK)", "Platform signature verified", "Content is currently live"]
            };
        } else if (status === 'fabricated_or_deleted') {
             return {
                type: 'url',
                status: 'synthetic',
                score: 100,
                platform,
                details: ["URL returns 404/Error", "Snapshot archives have no record", "High likelihood of fabrication"]
            };
        } else {
             return {
                type: 'url',
                status: 'uncertain',
                score: 50,
                platform,
                details: ["Platform handshake failed", "Could not verify definitively"]
            };
        }
    }

    // 2. Image Verification
    if (inputType === 'image') {
        const file = formData.get('image') as File;
        if (!file) return { type: 'image', status: 'error', score: 0, details: ["No image provided."] };

        // Analyze
        const { score, hasC2PA, c2paData, reasons } = await analyzeMedia('image', file.name);
        
        let status: 'real' | 'synthetic' | 'uncertain' = 'uncertain';
        if (score > 0.8) status = 'synthetic';
        else if (hasC2PA || score < 0.2) status = 'real';

        return {
            type: 'image',
            status,
            score: Math.round(score * 100),
            metadata: c2paData,
            details: reasons
        };
    }

    return { type: 'url', status: 'error', score: 0, details: ["Invalid input type."] };
}

