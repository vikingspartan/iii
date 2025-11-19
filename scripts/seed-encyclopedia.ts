import { faker } from '@faker-js/faker';
import { supabaseAdmin } from '../lib/supabase';
import { calculateIntegrityScore } from '../lib/grading-engine';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Configuration
const COMPANIES_TO_GENERATE = 20;

const INTERNET_FIRST_COMPANIES = [
  'Zenith SaaS', 'Apex Logistics', 'Streamline AI', 'Nova Dynamics', 'Hyperion Systems',
  'Quantum Leaps', 'Vertex Solutions', 'Omni Global', 'Flux Industries', 'Echo Media',
  'Nebula Networks', 'Pinnacle Corp', 'Synergy Soft', 'Vector Ventures', 'Horizon Labs',
  'Polaris Group', 'Ascend Tech', 'Vortex Energy', 'Catalyst Core', 'Momentum Matrix'
];

async function seed() {
  console.log('🌱 Starting Shadow Profile Seeder...');
  
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error("❌ Missing Environment Variables. Ensure .env.local exists with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
      process.exit(1);
  }

  for (let i = 0; i < COMPANIES_TO_GENERATE; i++) {
    const companyName = INTERNET_FIRST_COMPANIES[i] || faker.company.name();
    console.log(`\nProcessing: ${companyName}...`);

    // 1. Create Company
    const { data: company, error: companyError } = await supabaseAdmin
      .from('companies')
      .insert({
        name: companyName,
        domain: faker.internet.domainName(),
        description: faker.company.catchPhrase(),
        industry: faker.commerce.department(),
        status: 'Unclaimed',
        verification_tier: null,
      })
      .select()
      .single();

    if (companyError) {
      console.error(`Failed to create company ${companyName}:`, companyError.message);
      continue;
    }

    // 2. Generate Records
    const numRecords = faker.number.int({ min: 20, max: 50 });
    const recordsToInsert = [];

    for (let j = 0; j < numRecords; j++) {
      const typeRoll = Math.random();
      let recordType: 'Generic' | 'HighDetail' | 'Spam' = 'Generic';
      
      // 60% Generic, 30% High Detail, 10% Spam
      if (typeRoll < 0.6) recordType = 'Generic';
      else if (typeRoll < 0.9) recordType = 'HighDetail';
      else recordType = 'Spam';

      let record = {
        company_id: company.id,
        title: '',
        body: '',
        rating: 0,
        is_verified_human: false,
        ai_probability_score: 0,
        status: 'Quarantined' as 'Quarantined' | 'Published' | 'Admin_Override',
      };

      switch (recordType) {
        case 'Generic': // Low effort, unverified
          record.title = faker.word.adjective() + ' Service';
          record.body = faker.lorem.sentence();
          record.rating = faker.number.int({ min: 40, max: 80 });
          record.is_verified_human = false;
          record.ai_probability_score = faker.number.float({ min: 0.3, max: 0.7 });
          record.status = 'Published';
          break;
        
        case 'HighDetail': // Detailed, Verified Human
          record.title = faker.lorem.words(3);
          record.body = faker.lorem.paragraph();
          record.rating = faker.number.int({ min: 70, max: 100 });
          record.is_verified_human = true;
          record.ai_probability_score = faker.number.float({ min: 0.0, max: 0.1 });
          record.status = 'Published';
          break;

        case 'Spam': // Bot-like
          record.title = "GREAT OFFER!!!";
          record.body = faker.lorem.sentences(2) + " BUY NOW!";
          record.rating = faker.number.int({ min: 0, max: 100 }); // Spam ratings are erratic
          record.is_verified_human = false;
          record.ai_probability_score = faker.number.float({ min: 0.9, max: 0.99 });
          record.status = 'Quarantined'; // Spam usually caught, but some might slip through?
          // Let's let some spam slip through to affect score
          if (Math.random() > 0.8) record.status = 'Published';
          break;
      }

      recordsToInsert.push(record);
    }

    const { error: recordsError } = await supabaseAdmin.from('records').insert(recordsToInsert);
    if (recordsError) {
        console.error(`Failed to insert records for ${companyName}:`, recordsError.message);
    }

    // 3. Calculate Score
    await calculateIntegrityScore(company.id);
  }

  console.log('\n✅ Seeding Complete.');
  process.exit(0);
}

seed().catch((err) => {
    console.error("Fatal Error:", err);
    process.exit(1);
});

