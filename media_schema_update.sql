-- Update records table for Multimedia Support
-- Run this in your Supabase SQL Editor

-- 1. Add new columns to records table
ALTER TABLE records
ADD COLUMN media_type text CHECK (media_type IN ('text', 'image', 'video', 'social_post')) DEFAULT 'text',
ADD COLUMN media_url text,
ADD COLUMN c2pa_metadata jsonb,
ADD COLUMN forensic_score float;

-- 2. Create Storage Bucket for Evidence
-- Note: This requires the storage schema to be enabled (standard in Supabase)
INSERT INTO storage.buckets (id, name, public)
VALUES ('evidence_locker', 'evidence_locker', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Set Storage Policies (Public Read, Authenticated Upload)
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'evidence_locker' );

-- Allow anyone to upload for now (for the "Verify Anything" tool demo)
-- In production, strict auth policies apply.
CREATE POLICY "Public Upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'evidence_locker' );

