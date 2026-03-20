import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyHardenedLimits() {
  console.log('Connecting to remote Supabase project...');
  
  // 1. Update Course Videos bucket (100MB)
  const { error: videoError } = await supabase.storage.updateBucket('course-videos', {
    public: false,
    fileSizeLimit: 104857600, // 100MB
    allowedMimeTypes: ['video/mp4'],
  });

  if (videoError) {
    console.error('Error updating course-videos bucket:', videoError.message);
  } else {
    console.log('✓ Updated course-videos bucket (100MB, video/mp4)');
  }

  // 2. Update Course Documents bucket (10MB)
  const { error: docError } = await supabase.storage.updateBucket('course-documents', {
    public: false,
    fileSizeLimit: 10485760, // 10MB
    allowedMimeTypes: [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain', 
      'text/vtt'
    ],
  });

  if (docError) {
    console.error('Error updating course-documents bucket:', docError.message);
  } else {
    console.log('✓ Updated course-documents bucket (10MB, whitelisted docs)');
  }

  // 3. Update Course Thumbnails (5MB)
  const { error: thumbError } = await supabase.storage.updateBucket('course-thumbnails', {
    public: true,
    fileSizeLimit: 5242880, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  });

  if (thumbError) {
    console.error('Error updating course-thumbnails bucket:', thumbError.message);
  } else {
    console.log('✓ Updated course-thumbnails bucket (5MB)');
  }

  // 4. Update Module Images (10MB)
  const { error: imgError } = await supabase.storage.updateBucket('module-images', {
    public: true,
    fileSizeLimit: 10485760, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  });

  if (imgError) {
    console.error('Error updating module-images bucket:', imgError.message);
  } else {
    console.log('✓ Updated module-images bucket (10MB)');
  }
}

applyHardenedLimits().catch((err) => {
  console.error('Unhandled error:', err);
  process.exit(1);
});
