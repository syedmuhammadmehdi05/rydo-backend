-- Run this in Supabase Dashboard → SQL Editor
-- Go to: https://supabase.com/dashboard/project/gyruzhylrdemcpbvopjq/sql/new

-- Add missing columns to rides table
ALTER TABLE rides 
  ADD COLUMN IF NOT EXISTS distance float,
  ADD COLUMN IF NOT EXISTS duration float,
  ADD COLUMN IF NOT EXISTS optimized_route jsonb,
  ADD COLUMN IF NOT EXISTS pickup_points jsonb,
  ADD COLUMN IF NOT EXISTS destination jsonb,
  ADD COLUMN IF NOT EXISTS fare float,
  ADD COLUMN IF NOT EXISTS driver_id uuid REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';

-- Verify the table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'rides' 
ORDER BY ordinal_position;
