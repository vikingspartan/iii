/**
 * The Turing Engine
 * 
 * Responsible for analyzing content for synthetic patterns (AI Generation).
 * This is a mock implementation preparing for integration with GPTZero/Originality.ai.
 */

const AI_TRIGGERS = [
    "delve",
    "tapestry",
    "landscape",
    "testament",
    "moreover",
    "furthermore",
    "in conclusion",
    "beacon",
    "symphony",
    "comprehensive"
];

export async function analyzeContent(text: string): Promise<{ score: number; reasons: string[] }> {
    const reasons: string[] = [];
    let score = 0.0;
    
    const lowerText = text.toLowerCase();

    // 1. Length Check (Short text is hard to classify)
    if (text.length < 50) {
        return { score: 0.5, reasons: ["Insufficient Data"] };
    }

    // 2. Heuristic Check (Common LLM Hallucinations/Patterns)
    let triggerCount = 0;
    for (const trigger of AI_TRIGGERS) {
        if (lowerText.includes(trigger)) {
            triggerCount++;
            reasons.push(`Detected pattern: '${trigger}'`);
        }
    }

    if (triggerCount > 0) {
        // Simple linear scaling based on triggers, capped at 0.99
        // 1 trigger = 0.7, 2+ = 0.85+
        score = triggerCount > 1 ? 0.85 : 0.70;
        
        if (triggerCount > 3) score = 0.95;
    } else {
        // 3. Random Noise (Simulation of ML Model uncertainty)
        // Returns a low probability of AI for normal text (0.0 - 0.4)
        score = Math.random() * 0.4;
    }

    // Round to 2 decimals
    score = Math.round(score * 100) / 100;

    return { score, reasons };
}

export async function analyzeMedia(fileType: 'image' | 'video', fileName: string): Promise<{ 
    score: number; 
    hasC2PA: boolean; 
    c2paData?: any;
    reasons: string[];
}> {
    const reasons: string[] = [];
    let score = 0.0;

    // Mock C2PA Check
    // Simulate that filenames containing "signed" or "camera" have C2PA data
    const hasC2PA = fileName.toLowerCase().includes('signed') || fileName.toLowerCase().includes('camera');
    
    if (hasC2PA) {
        return {
            score: 0.0, // Verified source = Not AI
            hasC2PA: true,
            c2paData: {
                camera: "Sony A7III",
                date: new Date().toISOString(),
                signature: "0x88291A..."
            },
            reasons: ["C2PA Signature Valid", "Source Chain Verified"]
        };
    }

    // Mock Pixel/Frame Analysis
    // Simulate detection based on filename triggers for demo
    if (fileName.toLowerCase().includes('fake') || fileName.toLowerCase().includes('ai') || fileName.toLowerCase().includes('synthetic')) {
        score = 0.95;
        reasons.push("High likelihood of Face Swapping");
        reasons.push("Inconsistent lighting artifacts");
    } else {
        score = Math.random() * 0.3; // Low noise
        reasons.push("Pixel analysis within normal variance");
    }

    return {
        score,
        hasC2PA: false,
        reasons
    };
}
