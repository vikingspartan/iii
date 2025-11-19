import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error("❌ Missing Supabase credentials in .env.local");
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

const CSV_FILE = path.join(process.cwd(), 'miners/data/found_companies.csv');
const JSON_FILE = path.join(process.cwd(), 'miners/data/startup_dump.json');

// Helper to extract domain from URL
function extractDomain(url: string): string {
    try {
        let hostname = url;
        if (url.startsWith('http')) {
            hostname = new URL(url).hostname;
        }
        return hostname.replace(/^www\./, '');
    } catch (e) {
        return url; // Fallback
    }
}

async function ingest() {
    console.log("🚀 Starting Bulk Ingest to Supabase...");
    const companiesToUpsert: any[] = [];

    // 1. Process CSV (Common Crawl)
    if (fs.existsSync(CSV_FILE)) {
        console.log(`reading CSV: ${CSV_FILE}`);
        const csvContent = fs.readFileSync(CSV_FILE, 'utf-8');
        const { data } = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
        
        data.forEach((row: any) => {
            if (row.domain) {
                companiesToUpsert.push({
                    name: row.title || row.domain,
                    domain: extractDomain(row.domain),
                    description: row.description || row.tech_stack,
                    industry: 'E-Commerce', // Inferred from miner
                    status: 'Unclaimed',
                    iii_grade: 0,
                    verification_tier: null // Schema only allows 'Identity' or 'Biometric', so 'Unverified' is null
                });
            }
        });
    } else {
        console.warn(`⚠️ CSV file not found at ${CSV_FILE}`);
    }

    // 2. Process JSON (Product Hunt)
    if (fs.existsSync(JSON_FILE)) {
        console.log(`reading JSON: ${JSON_FILE}`);
        const jsonContent = fs.readFileSync(JSON_FILE, 'utf-8');
        try {
            const startups = JSON.parse(jsonContent);
            startups.forEach((startup: any) => {
                if (startup.url) {
                    companiesToUpsert.push({
                        name: startup.name,
                        domain: extractDomain(startup.url),
                        description: startup.tagline,
                        industry: 'Startup',
                        status: 'Unclaimed',
                        iii_grade: 0,
                        verification_tier: null
                    });
                }
            });
        } catch (e) {
            console.error("Error parsing JSON:", e);
        }
    } else {
        console.warn(`⚠️ JSON file not found at ${JSON_FILE}`);
    }

    console.log(`📊 Found ${companiesToUpsert.length} total records to ingest.`);

    // 3. Batch Upsert
    const BATCH_SIZE = 50;
    let processed = 0;

    // Deduplicate by domain before insert to avoid batch conflict errors
    const uniqueCompanies = Array.from(new Map(companiesToUpsert.map(item => [item.domain, item])).values());
    
    if (uniqueCompanies.length < companiesToUpsert.length) {
        console.log(`ℹ️ Deduplicated ${companiesToUpsert.length - uniqueCompanies.length} internal duplicates.`);
    }

    for (let i = 0; i < uniqueCompanies.length; i += BATCH_SIZE) {
        const batch = uniqueCompanies.slice(i, i + BATCH_SIZE);
        
        // Upsert with ignoreDuplicates: true to preserve existing grades/data
        const { error } = await supabase
            .from('companies')
            .upsert(batch, { 
                onConflict: 'domain', 
                ignoreDuplicates: true 
            });

        if (error) {
            console.error(`❌ Error batch ${i}-${i+BATCH_SIZE}:`, error.message);
        } else {
            processed += batch.length;
            console.log(`✅ Ingested ${processed}/${uniqueCompanies.length} companies...`);
        }
    }

    console.log("🎉 Ingest Complete.");
}

ingest().catch(console.error);

