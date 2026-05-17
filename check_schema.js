// Run this once to check what columns the rides table currently has
// node check_schema.js

const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
  realtime: { transport: ws }
});

async function checkSchema() {
  // Try to fetch one row to see what columns exist
  const { data, error } = await supabase
    .from('rides')
    .select('*')
    .limit(1);

  if (error) {
    console.log('❌ Error accessing rides table:', error.message);
    console.log('   Code:', error.code);
    console.log('   Details:', error.details);
  } else {
    console.log('✅ rides table accessible');
    console.log('   Columns found:', data.length > 0 ? Object.keys(data[0]).join(', ') : 'table is empty - cannot determine columns');
    console.log('   Row count:', data.length);
  }

  // Test insert with all required fields
  console.log('\n--- Testing INSERT ---');
  const { data: insertData, error: insertError } = await supabase
    .from('rides')
    .insert([{
      pickup_points: [{ lat: 23.685, lng: 90.356, address: 'Test' }],
      destination: { lat: 23.700, lng: 90.370, address: 'Dest' },
      fare: 350,
      status: 'pending'
    }])
    .select();

  if (insertError) {
    console.log('❌ INSERT failed:', insertError.message);
    console.log('   Code:', insertError.code);
    
    if (insertError.message.includes("column") && insertError.message.includes("schema cache")) {
      const colMatch = insertError.message.match(/find the '(.+?)' column/);
      if (colMatch) {
        console.log('\n⚠️  MISSING COLUMN:', colMatch[1]);
        console.log('   → Go to Supabase SQL Editor and run migration.sql');
        console.log('   → https://supabase.com/dashboard/project/gyruzhylrdemcpbvopjq/sql/new');
      }
    }
  } else {
    console.log('✅ INSERT succeeded! Row ID:', insertData[0]?.id);
    // Clean up test row
    await supabase.from('rides').delete().eq('id', insertData[0].id);
    console.log('   (test row deleted)');
  }
}

checkSchema().catch(console.error);
