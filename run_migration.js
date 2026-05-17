// Run this once: node run_migration.js
const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
  realtime: { transport: ws }
});

async function runMigration() {
  console.log('Running migration...');

  // Test each column one by one and report
  const testInsert = async (fields, label) => {
    const { data, error } = await supabase.from('rides').insert([fields]).select();
    if (error) {
      console.log(`❌ ${label}:`, error.message);
      return null;
    }
    await supabase.from('rides').delete().eq('id', data[0].id);
    console.log(`✅ ${label}: OK`);
    return true;
  };

  await testInsert({ pickup_points: [], destination: {}, fare: 100, status: 'pending' }, 'Basic columns');
  await testInsert({ pickup_points: [], destination: {}, fare: 100, status: 'pending', distance: 2.5 }, 'distance column');
  await testInsert({ pickup_points: [], destination: {}, fare: 100, status: 'pending', duration: 300 }, 'duration column');
  await testInsert({ pickup_points: [], destination: {}, fare: 100, status: 'pending', optimized_route: {} }, 'optimized_route column');

  console.log('\n--- Result ---');
  console.log('If any columns failed above, you MUST run migration.sql in Supabase SQL Editor:');
  console.log('https://supabase.com/dashboard/project/gyruzhylrdemcpbvopjq/sql/new');
}

runMigration().catch(console.error);
